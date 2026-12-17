using System;
using System.Diagnostics;
using Newtonsoft.Json;

namespace Reope.Design.WebView
{
    /// <summary>The tone of the result message, as the page's Message component shows it.</summary>
    public enum MessageTone { Info, Success, Warning, Danger }

    /// <summary>
    /// Shows a job's progress in a WebViewCore page with a Cancel button, then its result. Report and Finish can be called
    /// from any thread. Cancel arrives on the view's UI thread, so a job that blocks that thread never hears it.
    /// </summary>
    public sealed class ProgressBridge
    {
        const string Progress = "$progress", End = "$progress-end", Cancel = "$cancel";

        readonly IWebViewTarget view;
        // Sent again to a page that loads mid-job or after it: a docked pane rebuilds its WebView.
        volatile Tuple<string, string> last;
        volatile bool running;

        public ProgressBridge(IWebViewTarget view)
        {
            this.view = view;
            view.Initialized += (s, e) =>
            {
                var message = last;
                if (message != null) view.Send(message.Item1, message.Item2);
            };
            view.Received += OnReceived;
        }

        /// <summary>Raised when the user clicks Cancel while a job runs. A click after Finish is ignored.</summary>
        public event EventHandler CancelRequested;

        public void Report(int done, int total, string label)
        {
            running = true;
            Send(Progress, new { done, total, label });
        }

        public void Finish(string message, MessageTone tone)
        {
            running = false;
            Send(End, new { message, tone = tone.ToString().ToLowerInvariant() });
        }

        void Send(string header, object payload)
        {
            var message = Tuple.Create(header, JsonConvert.SerializeObject(payload));
            last = message;
            view.Send(message.Item1, message.Item2);
        }

        void OnReceived(string header, string json)
        {
            if (header != Cancel || !running) return;
            try { CancelRequested?.Invoke(this, EventArgs.Empty); }
            // A click in the page must not take Revit down with it: a throwing handler is logged, not rethrown into WebView2.
            catch (Exception ex) { Trace.WriteLine("[Reope.Design.WebView] CancelRequested handler threw: " + ex); }
        }
    }
}
