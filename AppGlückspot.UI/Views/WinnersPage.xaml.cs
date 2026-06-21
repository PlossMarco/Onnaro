using AppGlueckspot.Core;
using AppGlueckspot.Data;
using System;
using System.Collections.Generic;
using System.Text;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Data;
using System.Windows.Documents;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Navigation;
using System.Windows.Shapes;

namespace AppGlueckspot.UI.Views
{
    /// <summary>
    /// Interaktionslogik für WinnersPage.xaml
    /// </summary>
    public partial class WinnersPage : UserControl
    {
        public WinnersPage()
        {
            InitializeComponent();

            // 1. Daten laden (ALLES vor der Schleife)
            var draws = new DrawService().LastDraws();
            var users = new UserService().GetAllUsers();
            var pots = new PotService().GetAllPots();

            // 2. Schleife
            foreach (var draw in draws)
            {
                var user = users.FirstOrDefault(u => u.Id == draw.UserId);
                var pot = pots.FirstOrDefault(p => p.Id == draw.PotId);

                var row = new Border
                {
                    Background = (Brush)FindResource("BgCard"),
                    CornerRadius = new CornerRadius(8),
                    Padding = new Thickness(12),
                    Margin = new Thickness(0, 2, 0, 2)
                };

                var grid = new Grid();
                grid.ColumnDefinitions.Add(new ColumnDefinition());
                grid.ColumnDefinitions.Add(new ColumnDefinition());
                grid.ColumnDefinitions.Add(new ColumnDefinition());
                grid.ColumnDefinitions.Add(new ColumnDefinition());

                var txtName = new TextBlock { Text = user?.Name ?? "Unbekannt", Foreground = Brushes.White, FontSize = 12 };
                var txtPot = new TextBlock { Text = pot?.Name ?? "Unbekannt", Foreground = Brushes.White, FontSize = 12 };
                var txtDate = new TextBlock { Text = draw.Drawing.ToString("dd.MM.yy HH:mm"), Foreground = Brushes.White, FontSize = 12 };
                var txtPayout = new TextBlock { Text = $"€{draw.Payout:F2}", Foreground = Brushes.LimeGreen, FontSize = 12, TextAlignment = TextAlignment.Right };

                Grid.SetColumn(txtName, 0);
                Grid.SetColumn(txtPot, 1);
                Grid.SetColumn(txtDate, 2);
                Grid.SetColumn(txtPayout, 3);

                grid.Children.Add(txtName);
                grid.Children.Add(txtPot);
                grid.Children.Add(txtDate);
                grid.Children.Add(txtPayout);

                row.Child = grid;
                DrawList.Children.Add(row);
            }
        }
    }
}
