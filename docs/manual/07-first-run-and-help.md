## First run and help

### First run

The first time a person opens a tool, a compact banner sits at the top of the tool. It says what the tool does and what it changes, and it has a **Got it** button. The banner does not block the tool.

- The banner stops showing after **Got it** or after the first finished run. A cancelled or failed run does not count.
- There are no spotlight tours.
- The banner text stays in the help drawer.

### Second run and later

There is no banner. Fields open with the person's last-used settings.

### Help

The **Help** button and F1 open the same drawer inside the tool, never a second modal window. The drawer covers the right side of the tool. It shows the first-run text again and links to the docs page or section for that dialog or tab.

- Focus moves into the drawer when it opens, and goes back when it closes.
- Escape closes the drawer only, not a dialog around it.

In WPF, F1 is the default key of `ApplicationCommands.Help`, and the **Help** button in `Reope.TitleBar` raises that command, so both open the same drawer.

### Before a write

Show what will change, with counts: "Will change 42 walls on 3 levels". When the geometry is hard to explain, add a small diagram. It is expanded on the first run.

### Is it the first run?

The tool stores the first-run state on the computer, per person and per tool, with the last-used settings. This works offline. Usage data never decides it.

### Components

`FirstRunBanner` draws the banner and `HelpDrawer` draws the drawer. Both are in `@reopecom/design/preact` for the web and in `Reope.Design.Wpf` for WPF. They only display. The tool tells them whether it is the first run, and the tool stores **Got it**.

The storage and a shared first-run helper belong in the SDK docs. The SDK docs do not cover them yet.

### How much is it used?

Usage counts go to Dokk. Never send model names, file paths or project data. Usage per person is personal data under the GDPR.

Today a count is made when a command starts. No event marks a finished, cancelled or failed run yet. What is collected, and for how long, is documented in Dokk's own docs.
