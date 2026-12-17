using System.Diagnostics;
using NUnit.Framework;
using WarmBench.Contracts;

namespace Reope.Design.WebView.WarmBench
{
    [TestFixture]
    public class ProgressBridgeWarmTests : RevitTestBase
    {
        [Test]
        public void cancel_stops_a_running_job()
        {
            ProgressBridge progress = null;
            using (var host = new WebViewHost("new", target => progress = new ProgressBridge(target)))
            {
                host.Until(WebViewHost.Loaded);
                var cancel = new CancellationTokenSource();
                var requests = 0;
                progress.CancelRequested += (s, e) => { requests++; cancel.Cancel(); };
                var clock = Stopwatch.StartNew();
                // A fake 5-second job, off the UI thread: one that blocks the view's thread never receives $cancel.
                var job = Task.Run(() =>
                {
                    var done = 0;
                    for (; done < 50 && !cancel.IsCancellationRequested; done++)
                    {
                        progress.Report(done, 50, "Linking doors");
                        Thread.Sleep(100);
                    }
                    if (cancel.IsCancellationRequested) progress.Finish($"Stopped after {done} of 50 doors.", MessageTone.Warning);
                    else progress.Finish("Linked 50 doors.", MessageTone.Success);
                    return done;
                });
                host.Until("!!seen.progress && seen.progress.done >= 3 && seen.progress.label === 'Linking doors'");
                host.Eval("document.getElementById('cancel').click()");
                Assert.That(job.Wait(5000), "the job did not end");
                Assert.That(job.Result, Is.LessThan(50), "the job ran to the end");
                Assert.That(clock.Elapsed, Is.LessThan(TimeSpan.FromSeconds(4.5)));
                host.Until("!!seen.end && seen.end.tone === 'warning'");
                host.Eval("document.getElementById('cancel').click()");
                host.Eval("0");
                Thread.Sleep(300);
                Assert.That(requests, Is.EqualTo(1), "a click after the job ended was taken as Cancel");
            }
        }
    }
}
