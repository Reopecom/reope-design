## Revit patterns

Most Revit tools share these tasks. Only the progress pair is built. The other patterns have a rule and no shared part yet.

| Pattern | Rule | Shared part |
|---|---|---|
| Long job with progress and Cancel | Show how far it got in words and a bar. Cancel takes the place of Close. When the job ends, say what changed, with counts, and how to undo it. | `ProgressBridge` and `RevitProgress` |
| Results with "Show in model" | A count of problem elements offers "Show N in model". | None yet |
| Pick elements in the model | Say what to pick and how many are picked. | None yet |
| Presets and settings | Fields open with the person's last-used settings. | None yet |
| Sign-in and licence | Toolbox handles sign-in and checks the licence before a command runs. | None in this system |
| Batch runs | Say how many items ran, how many changed and how many were skipped. | None yet |
| Excel export and import | Name the file and say how many rows were written or read. | None yet |
| Error reporting | Say what stopped the job, what happened to the work already done, and one way forward. | None yet |

[Colour](#colour) describes the running, failed and done states, under "Running, failed, delete, done".

### Progress with Cancel

The progress pair has a C# half in `Reope.Design.WebView` and a web half in `@reopecom/design/revit`. For setup, see `packages/webview/README.md`.

```csharp
var progress = new ProgressBridge(WebViewTarget.For(webView));
progress.CancelRequested += (s, e) => cancel.Cancel();
progress.Report(84, 182, "Linking doors");                  // shows "Linking 84 of 182 doors"
progress.Finish("Linked 182 doors.", MessageTone.Success);
```

In the page, put `<RevitProgress />` in the footer in place of the Run and Close buttons while a job runs. It shows the words, the bar and Cancel, then the result message.

Run the job on another thread, or in short steps that return to Revit between them. A job that blocks the view's UI thread shows no progress and never hears Cancel.

A WPF tool has no shared progress part. Use a `ProgressBar` with words beside it, and a Cancel button in place of Close.
