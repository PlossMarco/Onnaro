using AppGlueckspot.Core;
using AppGlueckspot.Data;
using Microsoft.VisualBasic;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Threading;

namespace AppGlueckspot.UI.Views
{
    public partial class HomePage : UserControl
    {
        private DispatcherTimer countingDown;
        private DateTime payoutDaily;
        private DateTime payoutWeekly;
        private DateTime payoutMonthly;
        private DateTime payoutYearly;

        public HomePage()
        {

            InitializeComponent();
            countingDown = new DispatcherTimer();
            countingDown.Interval = TimeSpan.FromSeconds(1);


            if (AppState.CurrentUser != null)
            {
                // Pot´s aus der DB laden
                var service = new PotService();
                var alle = service.GetAllPots();
                var potDaily = alle.FirstOrDefault(p => p.Runtime == Runtime.Tag);
                var potWeekly = alle.FirstOrDefault(p => p.Runtime == Runtime.Woche);
                var potMonthly = alle.FirstOrDefault(p => p.Runtime == Runtime.Monat);
                var potYearly = alle.FirstOrDefault(p => p.Runtime == Runtime.Jahr);

                // aktueller Countdown/Pot berechnen und übergeben
                // DailyPot Countdown
                payoutDaily = potDaily.Payout;
                var dailyCountdown = payoutDaily - DateTime.Now;
                TxtDailyCountdown.Text = $"{dailyCountdown.Hours:D2}:{dailyCountdown.Minutes:D2}:{dailyCountdown.Seconds:D2}";

                // WeeklyPot Countdown
                payoutWeekly = potWeekly.Payout;
                var weeklyCountdown = payoutWeekly - DateTime.Now;
                TxtWeeklyCountdown.Text = $"{weeklyCountdown.Days:D2} Days {weeklyCountdown.Hours:D2}:{weeklyCountdown.Minutes:D2}:{weeklyCountdown.Seconds:D2}";

                // MonthlyPot Countdown
                payoutMonthly = potMonthly.Payout;
                var monthlyCountdown = payoutMonthly - DateTime.Now;
                TxtMonthlyCountdown.Text = $"{monthlyCountdown.Days:D2} Days {monthlyCountdown.Hours:D2}:{monthlyCountdown.Minutes:D2}:{monthlyCountdown.Seconds:D2}";

                // YearlyPot Countdown
                payoutYearly = potYearly.Payout;
                var yearlyCountdown = payoutYearly - DateTime.Now;
                TxtYearlyCountdown.Text = $"{yearlyCountdown.Days:D2} Days {yearlyCountdown.Hours:D2}:{yearlyCountdown.Minutes:D2}:{yearlyCountdown.Seconds:D2}";

                // aktueller Preispool/Pot übergeben
                TxtDailyPrize.Text = $"€{potDaily.Prize:F2}";
                TxtWeeklyPrize.Text = $"€{potWeekly.Prize:F2}";
                TxtMonthlyPrize.Text = $"€{potMonthly.Prize:F2}";
                TxtYearlyPrize.Text = $"€{potYearly.Prize:F2}";


                countingDown.Tick += Timer_Tick;
                countingDown.Start();


        TxtMyTickets.Text = AppState.CurrentUser.Tickets.ToString();


            }
        }

        private void WatchAd_Click(object sender, RoutedEventArgs e)
        {
            var service = new UserService();
            service.AddTicket(AppState.CurrentUser.Id);
            AppState.CurrentUser.Tickets++;
            TxtMyTickets.Text = AppState.CurrentUser.Tickets.ToString();
        }
        private void Timer_Tick(object sender, EventArgs e)
        {
            var dailyCountdown = payoutDaily - DateTime.Now;
            TxtDailyCountdown.Text = $"{dailyCountdown.Hours:D2}:{dailyCountdown.Minutes:D2}:{dailyCountdown.Seconds:D2}";

            var weeklyCountdown = payoutWeekly - DateTime.Now;
            TxtWeeklyCountdown.Text = $"{weeklyCountdown.Days:D2} Days {weeklyCountdown.Hours:D2}:{weeklyCountdown.Minutes:D2}:{weeklyCountdown.Seconds:D2}";

            var monthlyCountdown = payoutMonthly - DateTime.Now;
            TxtMonthlyCountdown.Text = $"{monthlyCountdown.Days:D2} Days {monthlyCountdown.Hours:D2}:{monthlyCountdown.Minutes:D2}:{monthlyCountdown.Seconds:D2}";

            var yearlyCountdown = payoutYearly - DateTime.Now;
            TxtYearlyCountdown.Text = $"{yearlyCountdown.Days:D2} Days {yearlyCountdown.Hours:D2}:{yearlyCountdown.Minutes:D2}:{yearlyCountdown.Seconds:D2}";
        }

    }
}