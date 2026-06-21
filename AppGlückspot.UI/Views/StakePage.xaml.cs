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
using System.Windows.Media.Animation;
using System.Windows.Media.Imaging;
using System.Windows.Navigation;
using System.Windows.Shapes;
using System.Xml.Linq;

namespace AppGlueckspot.UI.Views
{
    /// <summary>
    /// Interaktionslogik für StakePage.xaml
    /// </summary>
    public partial class StakePage : UserControl
    {
        private Pot pot;
        
        public StakePage(Pot pot)
        {
            InitializeComponent();
            this.pot = pot;
            TxtPotName.Text = pot.Name;
            TxtAvailableTickets.Text = AppState.CurrentUser.Tickets.ToString();
            var countdown = pot.Payout - DateTime.Now;
            TxtPotCountdown.Text = $"{countdown.Hours:D2}:{countdown.Minutes:D2}:{countdown.Seconds:D2}";
            TxtPotPrize.Text = $"€{pot.Prize:F2}";
            SliderStake.Maximum = (double)AppState.CurrentUser.Tickets;
            TxtMaxStake.Text = SliderStake.Maximum.ToString();
        }
        private void Stake_KeyDown(object sender, KeyEventArgs e)
        {
            bool befüllt = !string.IsNullOrWhiteSpace(TxtStakeAmount.Text);
            if (e.Key == Key.Enter && befüllt)
            {
                SetStake_Click(sender, e);
            }
        }
        private void Slider_ValueChanged(object sender, RoutedPropertyChangedEventArgs<double> e)
        {
            if (TxtStakeAmount != null)
                TxtStakeAmount.Text = SliderStake.Value.ToString();
        }
        private void StakeAmount_Changed(object sender, TextChangedEventArgs e)
        {
            if (SliderStake != null && double.TryParse(TxtStakeAmount.Text, out double wert))
                SliderStake.Value = wert;

        }
        private void SetStake_Click(object sender, RoutedEventArgs e)
        {
            var user = AppState.CurrentUser;
            var stake = (decimal)SliderStake.Value;
            var erfolg = new ParticipationService().AddParticipation(user.Id, pot.Id, stake);

            if (erfolg)
            {
                TxtStatus.Text = $"Erfolreich {stake} Tickets auf den {pot.Name} gesetzt!";
                AppState.CurrentUser.Tickets -= stake;
                TxtAvailableTickets.Text = AppState.CurrentUser.Tickets.ToString();
                SliderStake.Maximum = (double)AppState.CurrentUser.Tickets;
                pot.Prize += stake;
                TxtPotPrize.Text = $"€{pot.Prize:F2}";
            }
            else 
            {
                TxtStatus.Text = "Es gab leider ein Fehler beim setzen.";
            }

        }


    }
}
