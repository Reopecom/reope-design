# Reope.Design.WebView and @reopecom/design/revit

The coupled Revit components: parts of a WebViewCore page that need a C# half in the add-in and a web half in the page. Both halves of a pair live in `packages/webview/<pair>/` and change in one PR. The C# halves ship as the `Reope.Design.WebView` NuGet (`net48`, `net8.0-windows`, no Revit reference). The web halves ship in `@reopecom/design/revit` and need `@reopecom/web-view-core`, `@preact/signals` and `events` beside it (web-view-core imports Node's `events` without depending on it, so a browser bundle without the package throws on load). Install them yourself: they are not peers of `@reopecom/design`, because GitHub Packages drops `peerDependenciesMeta`, so an optional peer would install for every consumer, and web-view-core would bring `react` and `react-dom` with it. web-view-core's own optional `react` peers still install with it, until WebViewCore drops them the same way.

| Pair | C# half | Web half |
|---|---|---|
| Theme | `ThemeBridge` | `followRevitTheme()`, `revitTheme` |
| Progress with Cancel | `ProgressBridge` | `<RevitProgress />` |

## Adopt it

1. Reference the packages. The npm one comes from GitHub Packages, so the tool's `.npmrc` needs `@reopecom:registry=https://npm.pkg.github.com` (the token stays in your user `.npmrc`).

   ```xml
   <PackageReference Include="Reope.Design.WebView" Version="1.0.0-preview.1" />
   ```

   ```sh
   npm install @reopecom/design @reopecom/web-view-core @preact/signals events
   ```

2. Theme. In C#, attach the bridge on the view's UI thread, before the view loads:

   ```csharp
   using Reope.Design.WebView;

   var theme = new ThemeBridge(WebViewTarget.For(webView));   // webView: the WebView2UserControl
   // ...when the pane goes away for good:
   theme.Dispose();
   ```

   It follows `ReopeTheme`, so drive that from Revit once at startup, as the `Reope.Design.Wpf` README shows. In the page, before the first render:

   ```ts
   import '@reopecom/design/reope.css';
   import { followRevitTheme } from '@reopecom/design/revit';

   followRevitTheme();
   ```

   The page paints in Revit's theme from the first frame (the `theme` query parameter), then follows every change (the `$theme` message), also after a docked pane is undocked and rebuilds its WebView.

3. Progress with Cancel. In C#:

   ```csharp
   var progress = new ProgressBridge(WebViewTarget.For(webView));
   progress.CancelRequested += (s, e) => cancel.Cancel();      // a CancellationTokenSource the job checks
   progress.Report(84, 182, "Linking doors");                  // shown as "Linking 84 of 182 doors"
   progress.Finish("Linked 182 doors.", MessageTone.Success);
   ```

   In the page, put `<RevitProgress />` in the footer in place of the Run and Close buttons while a job runs. It shows the words and the bar with Cancel, then the result message.

   **The job must leave the view's UI thread free.** Cancel arrives on that thread, and progress is painted there too. A job that blocks it, such as one long Revit API call on Revit's main thread in a docked pane, shows no progress and never hears Cancel. Run the job on another thread, or in short steps that return to Revit between them. `Report` and `Finish` can be called from any thread. A Cancel after `Finish` is ignored.

## Messages and versions

Revit loads one C# half for every add-in, while each tool bundles its own web half, so the halves can be different versions. Each pair's `messages.json` lists its messages: header, direction, fields and the version that added it. `test/webview-skew.test.mjs` checks that both halves use only listed headers.

- Messages are additive within a major version. Add a field or a message, never change or remove one.
- Each half ignores headers, fields and values it does not know. A page without the theme pair keeps the OS theme (`prefers-color-scheme`); a host without it sends nothing and the page stays usable.
- Headers start with `$`, like WebViewCore's `$route`, so they never collide with a view model property.

## Tests

- C#: `dotnet test packages/webview/theme/csharp.Tests` (every pair's unit tests).
- Web: `npm test` from the repo root.
- In Revit: build `packages/webview/theme/warmbench` with `-p:RevitVersion=2025` and run its DLL with WarmBench in an open Revit 2025. It hosts a real WebView2 in a window and covers first paint, theme changes, an undocked pane, an old page and Cancel.
