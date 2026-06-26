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
    /// Interaktionslogik für MyTicketsPage.xaml
    /// </summary>
    public partial class MyTicketsPage : UserControl
    {
        public MyTicketsPage()
        {
            InitializeComponent();

            if (AppState.CurrentUser != null)
            {
                TxtTicketBalance.Text = AppState.CurrentUser.Tickets.ToString("0");
                var participations = new ParticipationService().ParticipationsOfUser(AppState.CurrentUser.Id);
                var pots = new PotService().GetAllPots();

                foreach (var participation in participations)
                {
                    var pot = pots.FirstOrDefault(p => p.Id == participation.PotId);

                    var row = new Border
                    {
                        Background = (Brush)FindResource("BgCard"),
                        CornerRadius = new CornerRadius(8),
                        Padding = new Thickness(12),
                        Margin = new Thickness(0, 2, 0, 2)
                    };

                    var grid = new Grid();
                    grid.ColumnDefinitions.Add(new ColumnDefinition());
                    grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });

                    var txtPot = new TextBlock { Text = pot?.Name ?? "Unbekannt", Foreground = Brushes.White, FontSize = 14 };
                    var txtStake = new TextBlock { Text = $"{participation.Stake:F0} Tickets", Foreground = Brushes.Gold, FontSize = 14, TextAlignment = TextAlignment.Right };

                    Grid.SetColumn(txtPot, 0);
                    Grid.SetColumn(txtStake, 1);
                    grid.Children.Add(txtPot);
                    grid.Children.Add(txtStake);

                    row.Child = grid;
                    StakeList.Children.Add(row);
                }

            }
        }
    }
}
