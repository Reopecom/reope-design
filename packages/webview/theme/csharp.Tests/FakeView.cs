using System;
using System.Collections.Generic;

namespace Reope.Design.WebView.Tests
{
    /// <summary>Stands in for a WebView2UserControl: records what the bridge sends, and lets a test load the page or post from it.</summary>
    sealed class FakeView : IWebViewTarget
    {
        public IDictionary<string, string> Query { get; } = new Dictionary<string, string>();
        public List<KeyValuePair<string, string>> Sent { get; } = new List<KeyValuePair<string, string>>();

        public event EventHandler Initialized;
        public event Action<string, string> Received;

        public void Send(string header, string json) => Sent.Add(new KeyValuePair<string, string>(header, json));

        public void Load() => Initialized?.Invoke(this, EventArgs.Empty);
        public void Post(string header, string json = "{}") => Received?.Invoke(header, json);
    }
}
