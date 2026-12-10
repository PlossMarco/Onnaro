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
            Loaded += HomePage_Loaded;
        }

        private void HomePage_Loaded(object sender, RoutedEventArgs e)
        {
            if (AppState.CurrentUser == null)
                return;

            var service = new PotService();
            var alle = service.GetAllPots();
            potDaily = alle.FirstOrDefault(p => p.Runtime == Runtime.Tag) ?? new Pot { Name = "Daily" };
            potWeekly = alle.FirstOrDefault(p => p.Runtime == Runtime.Woche) ?? new Pot { Name = "Weekly" };
            potMonthly = alle.FirstOrDefault(p => p.Runtime == Runtime.Monat) ?? new Pot { Name = "Monthly" };
            potYearly = alle.FirstOrDefault(p => p.Runtime == Runtime.Jahr) ?? new Pot { Name = "Yearly" };

            UpdateCountdowns();

            TxtDailyPrize.Text = $"€{potDaily.Prize:F2}";
            TxtWeeklyPrize.Text = $"€{potWeekly.Prize:F2}";
            TxtMonthlyPrize.Text = $"€{potMonthly.Prize:F2}";
            TxtYearlyPrize.Text = $"€{potYearly.Prize:F2}";

            countingDown.Tick += Timer_Tick;
            countingDown.Start();

            TxtMyTickets.Text = AppState.CurrentUser.Tickets.ToString();
        }

        private void UpdateCountdowns()
        {
            var dailyCountdown = potDaily.Payout - DateTime.Now;
            if (dailyCountdown.TotalSeconds > 0)
                TxtDailyCountdown.Text = $"{dailyCountdown.Hours:D2}:{dailyCountdown.Minutes:D2}:{dailyCountdown.Seconds:D2}";
            else
                TxtDailyCountdown.Text = "Ziehung fällig!";

            var weeklyCountdown = potWeekly.Payout - DateTime.Now;
            if (weeklyCountdown.TotalSeconds > 0)
                TxtWeeklyCountdown.Text = $"{weeklyCountdown.Days}d {weeklyCountdown.Hours:D2}:{weeklyCountdown.Minutes:D2}:{weeklyCountdown.Seconds:D2}";
            else
                TxtWeeklyCountdown.Text = "Ziehung fällig!";

            var monthlyCountdown = potMonthly.Payout - DateTime.Now;
            if (monthlyCountdown.TotalSeconds > 0)
                TxtMonthlyCountdown.Text = $"{monthlyCountdown.Days}d {monthlyCountdown.Hours:D2}:{monthlyCountdown.Minutes:D2}:{monthlyCountdown.Seconds:D2}";
            else
                TxtMonthlyCountdown.Text = "Ziehung fällig!";

            var yearlyCountdown = potYearly.Payout - DateTime.Now;
            if (yearlyCountdown.TotalSeconds > 0)
                TxtYearlyCountdown.Text = $"{yearlyCountdown.Days}d {yearlyCountdown.Hours:D2}:{yearlyCountdown.Minutes:D2}:{yearlyCountdown.Seconds:D2}";
            else
                TxtYearlyCountdown.Text = "Ziehung fällig!";
        }

        private void WatchAd_Click(object sender, RoutedEventArgs e)
        {
            var service = new UserService();
            bool erfolg = service.AddTicket(AppState.CurrentUser.Id);
            if (erfolg)
            {
                AppState.CurrentUser.Tickets++;
                TxtMyTickets.Text = AppState.CurrentUser.Tickets.ToString();
            }
        }
        private void Timer_Tick(object? sender, EventArgs e)
        {
            UpdateCountdowns();

            var drawService = new DrawService();
            var potService = new PotService();
            var userService = new UserService();

            var dailyCountdown = potDaily.Payout - DateTime.Now;
            if (dailyCountdown.TotalSeconds <= 0)
            {
                drawService.AddDraw(potDaily.Id);
                potDaily.Payout = potDaily.Payout.AddDays(1);
                potDaily.Prize = 0;
                TxtDailyPrize.Text = "€0,00";
                potService.UpdatePot(potDaily.Id, potDaily.Prize, potDaily.Payout);
            }

            var weeklyCountdown = potWeekly.Payout - DateTime.Now;
            if (weeklyCountdown.TotalSeconds <= 0)
            {
                drawService.AddDraw(potWeekly.Id);
                potWeekly.Payout = potWeekly.Payout.AddDays(7);
                potWeekly.Prize = 0;
                TxtWeeklyPrize.Text = "€0,00";
                potService.UpdatePot(potWeekly.Id, potWeekly.Prize, potWeekly.Payout);
            }

            var monthlyCountdown = potMonthly.Payout - DateTime.Now;
            if (monthlyCountdown.TotalSeconds <= 0)
            {
                drawService.AddDraw(potMonthly.Id);
                potMonthly.Payout = potMonthly.Payout.AddMonths(1);
                potMonthly.Prize = 0;
                TxtMonthlyPrize.Text = "€0,00";
                potService.UpdatePot(potMonthly.Id, potMonthly.Prize, potMonthly.Payout);
            }

            var yearlyCountdown = potYearly.Payout - DateTime.Now;
            if (yearlyCountdown.TotalSeconds <= 0)
            {
                drawService.AddDraw(potYearly.Id);
                potYearly.Payout = potYearly.Payout.AddYears(1);
                potYearly.Prize = 0;
                TxtYearlyPrize.Text = "€0,00";
                potService.UpdatePot(potYearly.Id, potYearly.Prize, potYearly.Payout);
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

        private void OpenAdmin_Click(object sender, RoutedEventArgs e)
        {
            var mainWindow = (MainWindow)Window.GetWindow(this);
            mainWindow.MainContent.Content = new AdminPage();
        }
    }
}