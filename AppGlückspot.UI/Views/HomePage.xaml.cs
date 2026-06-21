using AppGlueckspot.Core;
using AppGlueckspot.Data;
using Microsoft.VisualBasic;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Threading;

namespace AppGlueckspot.UI.Views
{
    public partial class HomePage : UserControl
    {
        private DispatcherTimer countingDown;
        private Pot potDaily = null!;
        private Pot potWeekly = null!;
        private Pot potMonthly = null!;
        private Pot potYearly = null!;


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
                potDaily = alle.FirstOrDefault(p => p.Runtime == Runtime.Tag);
                potWeekly = alle.FirstOrDefault(p => p.Runtime == Runtime.Woche);
                potMonthly = alle.FirstOrDefault(p => p.Runtime == Runtime.Monat);
                potYearly = alle.FirstOrDefault(p => p.Runtime == Runtime.Jahr);

                // aktueller Countdown/Pot berechnen und übergeben
                // DailyPot Countdown
                var dailyCountdown = potDaily.Payout - DateTime.Now;
                if (dailyCountdown.TotalSeconds > 0)
                    TxtDailyCountdown.Text = $"{dailyCountdown.Hours:D2}:{dailyCountdown.Minutes:D2}:{dailyCountdown.Seconds:D2}";
                else
                    TxtDailyCountdown.Text = "Ziehung fällig!";

                // WeeklyPot Countdown
                var weeklyCountdown = potWeekly.Payout - DateTime.Now;
                if (weeklyCountdown.TotalSeconds > 0)
                    TxtWeeklyCountdown.Text = $"{weeklyCountdown.Days}d {weeklyCountdown.Hours:D2}:{weeklyCountdown.Minutes:D2}:{weeklyCountdown.Seconds:D2}";
                else
                    TxtWeeklyCountdown.Text = "Ziehung fällig!";

                // MonthlyPot Countdown
                var monthlyCountdown = potMonthly.Payout - DateTime.Now;
                if (monthlyCountdown.TotalSeconds > 0)
                    TxtMonthlyCountdown.Text = $"{monthlyCountdown.Days}d {monthlyCountdown.Hours:D2}:{monthlyCountdown.Minutes:D2}:{monthlyCountdown.Seconds:D2}";
                else
                    TxtMonthlyCountdown.Text = "Ziehung fällig!";

                // YearlyPot Countdown
                var yearlyCountdown = potYearly.Payout - DateTime.Now;
                if (yearlyCountdown.TotalSeconds > 0)
                    TxtYearlyCountdown.Text = $"{yearlyCountdown.Days}d {yearlyCountdown.Hours:D2}:{yearlyCountdown.Minutes:D2}:{yearlyCountdown.Seconds:D2}";
                else
                    TxtYearlyCountdown.Text = "Ziehung fällig!";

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
        private void Timer_Tick(object? sender, EventArgs e)
        {
            var dailyCountdown = potDaily.Payout - DateTime.Now;
            if (dailyCountdown.TotalSeconds > 0)
                TxtDailyCountdown.Text = $"{dailyCountdown.Hours:D2}:{dailyCountdown.Minutes:D2}:{dailyCountdown.Seconds:D2}";
            else
            {
                new DrawService().AddDraw(potDaily.Id);
                potDaily.Payout = potDaily.Payout.AddDays(1);
                potDaily.Prize = 0;
                TxtDailyPrize.Text = "€0,00";
                new PotService().UpdatePot(potDaily.Id, potDaily.Prize, potDaily.Payout);
            }

            var weeklyCountdown = potWeekly.Payout - DateTime.Now;
            if (weeklyCountdown.TotalSeconds > 0)
                TxtWeeklyCountdown.Text = $"{weeklyCountdown.Days}d {weeklyCountdown.Hours:D2}:{weeklyCountdown.Minutes:D2}:{weeklyCountdown.Seconds:D2}";
            else
            {
                new DrawService().AddDraw(potWeekly.Id);
                potWeekly.Payout = potWeekly.Payout.AddDays(7);
                potWeekly.Prize = 0;
                TxtWeeklyPrize.Text = "€0,00";
                new PotService().UpdatePot(potWeekly.Id, potWeekly.Prize, potWeekly.Payout);
            }


            var monthlyCountdown = potMonthly.Payout - DateTime.Now;
            if (monthlyCountdown.TotalSeconds > 0)
                TxtMonthlyCountdown.Text = $"{monthlyCountdown.Days}d {monthlyCountdown.Hours:D2}:{monthlyCountdown.Minutes:D2}:{monthlyCountdown.Seconds:D2}";
            else
            {
                new DrawService().AddDraw(potMonthly.Id);
                potMonthly.Payout = potMonthly.Payout.AddMonths(1);
                potMonthly.Prize = 0;
                TxtMonthlyPrize.Text = "€0,00";
                new PotService().UpdatePot(potMonthly.Id, potMonthly.Prize, potMonthly.Payout);
            }

            var yearlyCountdown = potYearly.Payout - DateTime.Now;
            if (yearlyCountdown.TotalSeconds > 0)
                TxtYearlyCountdown.Text = $"{yearlyCountdown.Days}d {yearlyCountdown.Hours:D2}:{yearlyCountdown.Minutes:D2}:{yearlyCountdown.Seconds:D2}";
            else
            {
                new DrawService().AddDraw(potYearly.Id);
                potYearly.Payout = potYearly.Payout.AddYears(1);
                potYearly.Prize = 0;
                TxtYearlyPrize.Text = "€0,00";
                new PotService().UpdatePot(potYearly.Id, potYearly.Prize, potYearly.Payout);
            }
        }

        private void DailyPot_Click(object sender, MouseButtonEventArgs e)
        {
            var dailyStake = new StakePage(potDaily);
            var mainWindow = (MainWindow)Window.GetWindow(this);
            mainWindow.MainContent.Content = dailyStake;
        }
        private void WeeklyPot_Click(object sender, MouseButtonEventArgs e)
        {
            var weeklyStake = new StakePage(potWeekly);
            var mainWindow = (MainWindow)Window.GetWindow(this);
            mainWindow.MainContent.Content = weeklyStake;
        }
        private void MonthlyPot_Click(object sender, MouseButtonEventArgs e)
        {
            var monthlyStake = new StakePage(potMonthly);
            var mainWindow = (MainWindow)Window.GetWindow(this);
            mainWindow.MainContent.Content = monthlyStake;
        }
        private void YearlyPot_Click(object sender, MouseButtonEventArgs e)
        {
            var yearlyStake = new StakePage(potYearly);
            var mainWindow = (MainWindow)Window.GetWindow(this);
            mainWindow.MainContent.Content = yearlyStake;
        }
    }
}