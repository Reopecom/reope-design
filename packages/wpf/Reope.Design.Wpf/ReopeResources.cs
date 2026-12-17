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

        // shortcut: high contrast is read when a window is themed, listen to SystemParameters if it must flip while open
        public static ResourceDictionary Build(ReopeThemeKind theme, ReopeDensity density) =>
            Build(theme, density, SystemParameters.HighContrast);

        internal static ResourceDictionary Build(ReopeThemeKind theme, ReopeDensity density, bool highContrast)
        {
            lock (Cache)
            {
                var key = (theme, density, highContrast);
                if (!Cache.TryGetValue(key, out var d)) Cache[key] = d = Create(theme, density, highContrast);
                return d;
            }
        }

        /// <summary>The control styles. A new instance per call: styles belong to the UI thread that uses them.</summary>
        internal static ResourceDictionary Controls()
        {
            RegisterPackScheme();
            return (ResourceDictionary)Application.LoadComponent(new Uri(Component + "Styles/Controls.xaml", UriKind.Relative));
        }

        // Names the version: Revit can hold several copies of this assembly, and WPF would otherwise read from the first.
        static string Component
        {
            get
            {
                var assembly = typeof(ReopeResources).Assembly.GetName();
                return "/" + assembly.Name + ";v" + assembly.Version + ";component/";
            }
        }

        static void RegisterPackScheme()
        {
            // Registers the pack: scheme in hosts that never created a WPF Application.
            _ = System.IO.Packaging.PackUriHelper.UriSchemePack;
            _ = Application.Current;
        }

        static ResourceDictionary Create(ReopeThemeKind theme, ReopeDensity density, bool highContrast)
        {
            var d = new ResourceDictionary { [Marker] = true };
            Add(d, theme == ReopeThemeKind.Dark ? typeof(ReopeTokens.Dark) : typeof(ReopeTokens.Light));
            Add(d, density == ReopeDensity.Compact ? typeof(ReopeTokens.Compact) : typeof(ReopeTokens.Comfortable));
            Add(d, typeof(ReopeTokens.Scale));
            d["Reope.OnSelectionBrush"] = d["Reope.TextBrush"];
            if (highContrast) UseSystemColours(d);
            AddShapes(d);
            d["Reope.FontSans"] = Font(ReopeTokens.Scale.FontSans);
            d["Reope.FontMono"] = Font(ReopeTokens.Scale.FontMono);
            return d;
        }

        // WPF does not convert a double resource to a Thickness or a CornerRadius.
        static void AddShapes(ResourceDictionary d)
        {
            const double s1 = ReopeTokens.Scale.Space1, s2 = ReopeTokens.Scale.Space2, s3 = ReopeTokens.Scale.Space3, s4 = ReopeTokens.Scale.Space4;
            const double ring = ReopeTokens.Scale.FocusRingWidth;
            d["Reope.Hairline"] = new Thickness(1);
            d["Reope.HairlineBottom"] = new Thickness(0, 0, 0, 1);
            d["Reope.LineBottom"] = new Thickness(0, 0, 0, ring);
            d["Reope.FocusMargin"] = new Thickness(-(ring + ReopeTokens.Scale.FocusRingOffset));
            d["Reope.ButtonPadding"] = new Thickness(s3, 0, s3, 0);
            d["Reope.ButtonPaddingStrong"] = new Thickness(s4, 0, s4, 0);
            d["Reope.FieldPadding"] = new Thickness(s2, 0, s2, 0);
            d["Reope.UnitMargin"] = new Thickness(0, 0, s2, 0);
            d["Reope.CellPadding"] = new Thickness(s2, s1 / 2, s2, s1 / 2);
            d["Reope.MessagePadding"] = new Thickness(s3, s2, s3, s2);
            d["Reope.PopupPadding"] = new Thickness(s1);
            d["Reope.LabelGap"] = new Thickness(s2, 0, 0, 0);
            d["Reope.HintGap"] = new Thickness(0, s1, 0, 0);
            d["Reope.CornerSm"] = new CornerRadius(ReopeTokens.Scale.RadiusSm);
            d["Reope.CornerMd"] = new CornerRadius(ReopeTokens.Scale.RadiusMd);
            d["Reope.CornerFull"] = new CornerRadius(s2);
        }

        // Windows picks every colour. Borders and text stay visible; fills that carry meaning use the highlight pair.
        static void UseSystemColours(ResourceDictionary d)
        {
            foreach (var f in typeof(ReopeTokens.Light).GetFields(BindingFlags.Public | BindingFlags.Static))
                d["Reope." + f.Name + "Brush"] = SystemBrush(f.Name);
            d["Reope.OnSelectionBrush"] = SystemBrush("OnSelection");
        }

        static SolidColorBrush SystemBrush(string name)
        {
            Color c;
            switch (name)
            {
                case "OnSelection": case "OnAccent": case "OnDanger": case "OnWarning": case "OnSuccess": case "OnInfo":
                    c = SystemColors.HighlightTextColor; break;
                case "Accent": case "AccentHover": case "AccentPressed": case "Selection": case "ProgressFill":
                case "Danger": case "DangerHover": case "DangerPressed": case "Warning": case "Success": case "Info":
                    c = SystemColors.HighlightColor; break;
                case "TextDisabled": case "DisabledBorder":
                    c = SystemColors.GrayTextColor; break;
                case "Surface": case "SurfaceRaised": case "InputBg": case "DisabledBg": case "ControlHover": case "ControlPressed":
                case "TextInverse": case "ProgressTrack":
                    c = SystemColors.WindowColor; break;
                default:
                    c = name.EndsWith("Tint") ? SystemColors.WindowColor : SystemColors.WindowTextColor; break;
            }
            var brush = new SolidColorBrush(c);
            brush.Freeze();
            return brush;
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
            RegisterPackScheme();
            return new FontFamily(new Uri("pack://application:,,," + Component + "fonts/"), "./#" + families);
        }
    }
}
