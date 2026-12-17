using System;
using System.Collections.Generic;
using System.Reflection;
using System.Windows;
using System.Windows.Media;

namespace Reope.Design.Wpf
{
    public static class ReopeResources
    {
        internal const string Marker = "Reope.Marker";

        static readonly Dictionary<(ReopeThemeKind, ReopeDensity, bool), ResourceDictionary> Cache =
            new Dictionary<(ReopeThemeKind, ReopeDensity, bool), ResourceDictionary>();

        public static ResourceDictionary Build(ReopeThemeKind theme, ReopeDensity density) =>
            Build(theme, density, SystemParameters.HighContrast);

        internal static ResourceDictionary Build(ReopeThemeKind theme, ReopeDensity density, bool highContrast)
        {
            lock (Cache)
            {
                var key = (theme, density, highContrast);
                if (!Cache.TryGetValue(key, out var d)) Cache[key] = d = Create(theme, density);
                return d;
            }
        }

        static ResourceDictionary Create(ReopeThemeKind theme, ReopeDensity density)
        {
            var d = new ResourceDictionary { [Marker] = true };
            Add(d, theme == ReopeThemeKind.Dark ? typeof(ReopeTokens.Dark) : typeof(ReopeTokens.Light));
            Add(d, density == ReopeDensity.Compact ? typeof(ReopeTokens.Compact) : typeof(ReopeTokens.Comfortable));
            Add(d, typeof(ReopeTokens.Scale));
            d["Reope.FontSans"] = Font(ReopeTokens.Scale.FontSans);
            d["Reope.FontMono"] = Font(ReopeTokens.Scale.FontMono);
            return d;
        }

        static void Add(ResourceDictionary d, Type tokens)
        {
            foreach (var f in tokens.GetFields(BindingFlags.Public | BindingFlags.Static))
            {
                var value = f.GetValue(null);
                if (value is Color color)
                {
                    var brush = new SolidColorBrush(color);
                    brush.Freeze();
                    d["Reope." + f.Name + "Brush"] = brush;
                }
                else if (value is double) d["Reope." + f.Name] = value;
            }
        }

        static FontFamily Font(string families)
        {
            // Registers the pack: scheme in hosts that never created a WPF Application.
            _ = System.IO.Packaging.PackUriHelper.UriSchemePack;
            _ = Application.Current;
            var assembly = typeof(ReopeResources).Assembly.GetName();
            return new FontFamily(new Uri("pack://application:,,,/" + assembly.Name + ";v" + assembly.Version + ";component/fonts/"), "./#" + families);
        }
    }
}
