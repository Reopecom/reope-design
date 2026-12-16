using Autodesk.Revit.Attributes;
using Autodesk.Revit.DB;
using Autodesk.Revit.UI;

namespace Reope.Design.Gallery
{
    [Transaction(TransactionMode.ReadOnly)]
    public class ShowCheckWindow : IExternalCommand
    {
        public Result Execute(ExternalCommandData commandData, ref string message, ElementSet elements)
        {
            var window = CheckWindow.Create();
            new System.Windows.Interop.WindowInteropHelper(window) { Owner = commandData.Application.MainWindowHandle };
            window.Show();
            return Result.Succeeded;
        }
    }
}
