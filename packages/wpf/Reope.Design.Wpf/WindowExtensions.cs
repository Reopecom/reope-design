using System.Linq;
using System.Windows;
using System.Windows.Input;

namespace Reope.Design.Wpf
{
    public static class WindowExtensions
    {
        public static void ApplyReopeTheme(this Window w, ReopeDensity density = ReopeDensity.Comfortable, bool lightOnly = false)
        {
            ReopeTheme.Register(w, w.Resources, density, lightOnly);
            // An implicit Window style does not reach subclasses, so it is set by key.
            if (w.Style == null) w.SetResourceReference(FrameworkElement.StyleProperty, ReopeStyles.Window);
            if (!w.CommandBindings.Cast<CommandBinding>().Any(b => b.Command == SystemCommands.CloseWindowCommand))
                w.CommandBindings.Add(new CommandBinding(SystemCommands.CloseWindowCommand, (s, e) => w.Close()));
        }

        /// <summary>
        /// Styles every window of the application. Only for apps you own: in Revit the Application is shared by
        /// all add-ins, so an add-in calls ApplyReopeTheme on its own windows instead.
        /// </summary>
        public static void ApplyReopeTheme(this Application app, ReopeDensity density = ReopeDensity.Comfortable, bool lightOnly = false) =>
            ReopeTheme.Register(app, app.Resources, density, lightOnly);
    }
}
