using System;
using System.Collections.Generic;
using Microsoft.Web.WebView2.Core;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using WebViewCore;

namespace Reope.Design.WebView
{
    /// <summary>What a bridge needs from a WebView: the query read before navigation, a page-ready signal, and messages both ways.</summary>
    public interface IWebViewTarget
    {
        IDictionary<string, string> Query { get; }

        /// <summary>Raised each time a page has loaded and can take messages, again after every rebuild or reload.</summary>
        event EventHandler Initialized;

        /// <summary>A message from the page: header and payload JSON.</summary>
        event Action<string, string> Received;

        void Send(string header, string json);
    }

    public static class WebViewTarget
    {
        public static IWebViewTarget For(WebView2UserControl view) => new Adapter(view);

        sealed class Adapter : IWebViewTarget
        {
            readonly WebView2UserControl view;
            CoreWebView2 attached;

            public Adapter(WebView2UserControl view)
            {
                this.view = view;
                // The control's Initialized fires as navigation starts, so a message sent then lands in the old document.
                // Wait for the page's DOMContentLoaded on each CoreWebView2 instead: a docked pane rebuilds it.
                view.Initialized += (s, e) => Attach();
                Attach();
                view.MessageReceived += (s, m) => Received?.Invoke(m.header, JsonConvert.SerializeObject(m.payload));
            }

            void Attach()
            {
                var core = view.CoreWebView2;
                if (core == null || ReferenceEquals(core, attached)) return;
                attached = core;
                core.DOMContentLoaded += (s, e) => Initialized?.Invoke(this, EventArgs.Empty);
            }

            public IDictionary<string, string> Query => view.Query;
            public event EventHandler Initialized;
            public event Action<string, string> Received;
            public void Send(string header, string json) => view.Send(new Message(header, new JRaw(json)) { method = Method.set });
        }
    }
}
