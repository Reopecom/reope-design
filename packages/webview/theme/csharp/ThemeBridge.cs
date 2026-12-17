using System;
using System.Threading;
using Newtonsoft.Json;
using Reope.Design.Wpf;

namespace Reope.Design.WebView
{
    /// <summary>
    /// Keeps a WebViewCore page in Revit's theme: <c>theme=light|dark</c> in the query for the first paint, and a
    /// <c>$theme</c> message on every change and every page load. Create it on the view's UI thread, before the view loads.
    /// </summary>
    public sealed class ThemeBridge : IDisposable
    {
        const string Header = "$theme";

        readonly IWebViewTarget view;
        // ReopeTheme.Changed can fire on any thread; the view's Query and Send belong to the thread that made this bridge.
        readonly SynchronizationContext context = SynchronizationContext.Current;

        public ThemeBridge(IWebViewTarget view)
        {
            this.view = view;
            view.Query["theme"] = Name;
            view.Initialized += OnInitialized;
            ReopeTheme.Changed += OnChanged;
        }

        static string Name => ReopeTheme.Current == ReopeThemeKind.Dark ? "dark" : "light";

        void OnInitialized(object sender, EventArgs e) => Send();

        void OnChanged(object sender, ReopeThemeKind theme)
        {
            if (context == null) Apply();
            else context.Post(_ => Apply(), null);
        }

        void Apply()
        {
            view.Query["theme"] = Name;
            Send();
        }

        void Send() => view.Send(Header, JsonConvert.SerializeObject(new { theme = Name }));

        public void Dispose()
        {
            ReopeTheme.Changed -= OnChanged;
            view.Initialized -= OnInitialized;
        }
    }
}
