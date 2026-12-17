using System.Diagnostics;
using System.Windows;
using System.Windows.Threading;
using NUnit.Framework;
using WebViewCore;

namespace Reope.Design.WebView.WarmBench
{
    /// <summary>
    /// A real WebView2UserControl in a window on its own UI thread, showing a page from EmbeddedAssets with a ThemeBridge
    /// attached, as a tool's pane would be. The test thread stays free to change the theme and to wait.
    /// </summary>
    sealed class WebViewHost : IDisposable
    {
        /// <summary>True once the "new" page has run its DOMContentLoaded.</summary>
        public const string Loaded = "!!(window.seen && seen.loadSurface)";

        readonly Thread thread;
        Window window;
        WebView2UserControl view;
        ThemeBridge theme;
        string failure;

        public WebViewHost(string page, Action<IWebViewTarget> wire = null)
        {
            Exception error = null;
            var opened = new ManualResetEventSlim();
            thread = new Thread(() =>
            {
                // Inside the pump, so the bridges capture this thread's SynchronizationContext as they do in a tool.
                Dispatcher.CurrentDispatcher.BeginInvoke(new Action(() =>
                {
                    try
                    {
                        view = new WebView2UserControl { AssetsAssembly = typeof(WebViewHost).Assembly, UriString = "file:///EmbeddedAssets/" + page };
                        view.InitFailed += (s, e) => failure = e.Exception.ToString();
                        var target = WebViewTarget.For(view);
                        theme = new ThemeBridge(target);
                        wire?.Invoke(target);
                        window = new Window { Title = "Reope WebView bridge test", Width = 480, Height = 320, Content = view };
                        window.Show();
                    }
                    catch (Exception ex) { error = ex; }
                    opened.Set();
                }));
                Dispatcher.Run();
            });
            thread.SetApartmentState(ApartmentState.STA);
            thread.IsBackground = true;
            thread.Start();
            Assert.That(opened.Wait(15000), "window never opened");
            if (error != null) throw new Exception(error.ToString());
        }

        /// <summary>Runs script in the current page and returns its result as JSON ("null" while no page is up).</summary>
        public string Eval(string script) =>
            view.Dispatcher.Invoke(() => view.CoreWebView2?.ExecuteScriptAsync(script) ?? Task.FromResult("null")).Result;

        public void Until(string condition, int timeoutMs = 15000)
        {
            var clock = Stopwatch.StartNew();
            while (Eval(condition) != "true")
            {
                if (clock.ElapsedMilliseconds > timeoutMs) Assert.Fail($"timed out waiting for {condition}\n{failure}");
                Thread.Sleep(100);
            }
        }

        /// <summary>What a docked pane does when it is undocked: the control is unloaded and drops its WebView2.</summary>
        public void Undock()
        {
            view.Dispatcher.Invoke(() => window.Content = null);
            view.Dispatcher.Invoke(() => { }, DispatcherPriority.ContextIdle);
            Assert.That(view.Dispatcher.Invoke(() => view.CoreWebView2), Is.Null, "the WebView2 was not dropped");
        }

        /// <summary>Loaded again: a new WebView2 navigates to the page again.</summary>
        public void Dock() => view.Dispatcher.Invoke(() => window.Content = view);

        public void Dispose()
        {
            view.Dispatcher.Invoke(() => { theme.Dispose(); window.Close(); });
            view.Dispatcher.InvokeShutdown();
            thread.Join(5000);
        }
    }
}
