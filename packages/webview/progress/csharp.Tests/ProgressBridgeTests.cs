using System;
using System.Collections.Generic;
using System.Linq;
using NUnit.Framework;

namespace Reope.Design.WebView.Tests
{
    [TestFixture]
    public class ProgressBridgeTests
    {
        static KeyValuePair<string, string> Sent(string header, string json) => new KeyValuePair<string, string>(header, json);

        [Test]
        public void report_sends_progress()
        {
            var view = new FakeView();
            new ProgressBridge(view).Report(84, 182, "Linking doors");
            Assert.That(view.Sent, Is.EqualTo(new[] { Sent("$progress", "{\"done\":84,\"total\":182,\"label\":\"Linking doors\"}") }));
        }

        [Test]
        public void finish_sends_the_result()
        {
            var view = new FakeView();
            new ProgressBridge(view).Finish("Linked 182 \"doors\".", MessageTone.Success);
            Assert.That(view.Sent, Is.EqualTo(new[] { Sent("$progress-end", "{\"message\":\"Linked 182 \\\"doors\\\".\",\"tone\":\"success\"}") }));
        }

        [Test]
        public void cancel_message_raises_event()
        {
            var view = new FakeView();
            var bridge = new ProgressBridge(view);
            var raised = 0;
            bridge.CancelRequested += (s, e) => raised++;
            bridge.Report(1, 10, "Linking doors");
            view.Post("$progress");
            view.Post("$cancel");
            Assert.That(raised, Is.EqualTo(1));
        }

        [Test]
        public void late_cancel_is_ignored()
        {
            var view = new FakeView();
            var bridge = new ProgressBridge(view);
            var raised = 0;
            bridge.CancelRequested += (s, e) => raised++;
            view.Post("$cancel");
            bridge.Report(1, 10, "Linking doors");
            bridge.Finish("Linked 10 doors.", MessageTone.Success);
            Assert.DoesNotThrow(() => view.Post("$cancel"));
            Assert.That(raised, Is.Zero);
            // The next job can be cancelled again.
            bridge.Report(1, 10, "Linking doors");
            view.Post("$cancel");
            Assert.That(raised, Is.EqualTo(1));
        }

        [Test]
        public void a_throwing_cancel_handler_stays_in_the_host()
        {
            var view = new FakeView();
            var bridge = new ProgressBridge(view);
            bridge.CancelRequested += (s, e) => throw new InvalidOperationException("tool bug");
            bridge.Report(1, 10, "Linking doors");
            Assert.DoesNotThrow(() => view.Post("$cancel"));
        }

        [Test]
        public void a_page_that_loads_mid_job_gets_the_latest_state()
        {
            var view = new FakeView();
            var bridge = new ProgressBridge(view);
            view.Load();
            Assert.That(view.Sent, Is.Empty, "nothing to show before the first job");
            bridge.Report(1, 10, "Linking doors");
            bridge.Report(2, 10, "Linking doors");
            view.Load();
            Assert.That(view.Sent.Last(), Is.EqualTo(Sent("$progress", "{\"done\":2,\"total\":10,\"label\":\"Linking doors\"}")));
            bridge.Finish("Linked 10 doors.", MessageTone.Success);
            view.Load();
            Assert.That(view.Sent.Last(), Is.EqualTo(Sent("$progress-end", "{\"message\":\"Linked 10 doors.\",\"tone\":\"success\"}")));
        }
    }
}
