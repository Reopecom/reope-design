using System;
using System.Collections.Generic;
using System.Linq;
using System.Windows;
using System.Windows.Threading;

namespace Reope.Design.Wpf
{
    public enum ReopeThemeKind { Light, Dark }
    public enum ReopeDensity { Comfortable, Compact }

    public static class ReopeTheme
    {
        sealed class Target
        {
            public WeakReference<DispatcherObject> Owner;
            public ResourceDictionary Resources;
            public ReopeDensity Density;
            public bool LightOnly;
        }

        static readonly List<Target> Targets = new List<Target>();

        public static ReopeThemeKind Current { get; private set; }

        public static event EventHandler<ReopeThemeKind> Changed;

        public static void Set(ReopeThemeKind theme)
        {
            if (theme == Current) return;
            Current = theme;
            Target[] live;
            lock (Targets)
            {
                Targets.RemoveAll(t => !t.Owner.TryGetTarget(out _));
                live = Targets.ToArray();
            }
            foreach (var t in live)
            {
                if (t.LightOnly || !t.Owner.TryGetTarget(out var owner)) continue;
                // Windows can live on their own UI threads, and a closed thread can never run the update.
                if (owner.Dispatcher.HasShutdownStarted) continue;
                if (owner.CheckAccess()) Merge(t);
                else owner.Dispatcher.BeginInvoke(new Action(() => Merge(t)));
            }
            Changed?.Invoke(null, theme);
        }

        internal static void Register(DispatcherObject owner, ResourceDictionary resources, ReopeDensity density, bool lightOnly)
        {
            var target = new Target { Owner = new WeakReference<DispatcherObject>(owner), Resources = resources, Density = density, LightOnly = lightOnly };
            lock (Targets)
            {
                Targets.RemoveAll(t => !t.Owner.TryGetTarget(out var o) || ReferenceEquals(o, owner));
                Targets.Add(target);
            }
            Merge(target);
            if (!resources.MergedDictionaries.Any(m => m.Contains(ReopeStyles.Window)))
                resources.MergedDictionaries.Add(ReopeResources.Controls());
        }

        static void Merge(Target t)
        {
            var dictionary = ReopeResources.Build(t.LightOnly ? ReopeThemeKind.Light : Current, t.Density);
            var merged = t.Resources.MergedDictionaries;
            var old = merged.FirstOrDefault(m => m.Contains(ReopeResources.Marker));
            if (old == null) merged.Add(dictionary);
            else merged[merged.IndexOf(old)] = dictionary;
        }
    }
}
