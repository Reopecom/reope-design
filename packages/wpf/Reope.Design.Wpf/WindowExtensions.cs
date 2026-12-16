using System.Windows;

namespace Reope.Design.Wpf
{
    public static class WindowExtensions
    {
        public static void ApplyReopeTheme(this Window w, ReopeDensity density = ReopeDensity.Comfortable, bool lightOnly = false) =>
            ReopeTheme.Register(w, w.Resources, density, lightOnly);

        public static void ApplyReopeTheme(this Application app, ReopeDensity density = ReopeDensity.Comfortable, bool lightOnly = false) =>
            ReopeTheme.Register(app, app.Resources, density, lightOnly);
    }
}
