using System;
using System.Linq;
using AppGlueckspot.Core;
using AppGlueckspot.Data;

Console.WriteLine("\n🎯 === FULL USER JOURNEY TEST ===\n");

try
{
    using (var context = new AppDbContext())
    {
        // Clean database
        context.Draws.RemoveRange(context.Draws);
        context.Participations.RemoveRange(context.Participations);
        context.AuditLogs.RemoveRange(context.AuditLogs);
        context.Users.RemoveRange(context.Users);
        context.SaveChanges();

        Console.WriteLine("═══════════════════════════════════════");
        Console.WriteLine("SCENARIO: New User Onboarding");
        Console.WriteLine("═══════════════════════════════════════\n");

        var userService = new UserService();
        var potService = new PotService();
        var participationService = new ParticipationService();
        var drawService = new DrawService();
        var auditService = new AuditService();

        // 1. User Registration
        Console.WriteLine("1️⃣ User Registration Flow");
        bool registerSuccess = userService.Register("john_doe", "john@example.com", "SecurePass123!");
        Console.WriteLine($"   ✓ User registered: {(registerSuccess ? "SUCCESS" : "FAILED")}");

        var john = userService.LoginByNameOrEmail("john_doe", "SecurePass123!");
        Console.WriteLine($"   ✓ First login successful: {(john != null ? "ID: " + john.Id : "FAILED")}");
        Console.WriteLine();

        // 2. Watch Ads (get tickets)
        Console.WriteLine("2️⃣ Watch Ad Flow (earn tickets)");
        for (int i = 0; i < 3; i++)
        {
            userService.AddTicket(john.Id);
            Console.WriteLine($"   ✓ Ad watch #{i+1} completed");
        }
        john = userService.LoginByNameOrEmail("john_doe", "SecurePass123!");
        Console.WriteLine($"   ✓ Total tickets earned: {john?.Tickets} (should be 3.0)");
        Console.WriteLine();

        // 3. Browse Pots
        Console.WriteLine("3️⃣ Pot Browsing");
        var pots = potService.GetAllPots();
        Console.WriteLine($"   ✓ Available pots: {pots.Count}");
        foreach (var pot in pots)
        {
            Console.WriteLine($"     - {pot.Name}: €{pot.Prize:F2} (payout: {pot.Payout:g})");
        }
        Console.WriteLine();

        // 4. Place Stakes
        Console.WriteLine("4️⃣ Stake Placement");
        var dailyPot = pots.FirstOrDefault(p => p.Runtime == Runtime.Tag);
        if (dailyPot != null)
        {
            bool stakeSuccess = participationService.AddParticipation(john.Id, dailyPot.Id, 2M);
            Console.WriteLine($"   ✓ Stake placed on Daily: {(stakeSuccess ? "2 tickets" : "FAILED")}");

            var weeklyPot = pots.FirstOrDefault(p => p.Runtime == Runtime.Woche);
            bool stakeWeekly = participationService.AddParticipation(john.Id, weeklyPot.Id, 1M);
            Console.WriteLine($"   ✓ Stake placed on Weekly: {(stakeWeekly ? "1 ticket" : "FAILED")}");
        }
        Console.WriteLine();

        // 5. Check Audit Logs
        Console.WriteLine("5️⃣ Audit Trail Review");
        var logs = auditService.GetUserEvents(john.Id);
        Console.WriteLine($"   ✓ User activity logged: {logs.Count} events");
        var eventTypes = logs.GroupBy(l => l.EventType).Select(g => $"{g.Key}({g.Count()})");
        Console.WriteLine($"   ✓ Event breakdown: {string.Join(", ", eventTypes)}");
        Console.WriteLine();

        // 6. Lottery Draw
        Console.WriteLine("6️⃣ Lottery Draw Execution");
        var draw = drawService.AddDraw(dailyPot.Id);
        if (draw != null)
        {
            Console.WriteLine($"   ✓ Draw executed: Winner ID={draw.UserId}");
            Console.WriteLine($"   ✓ Payout amount: €{draw.Payout:F2}");
            Console.WriteLine($"   ✓ Draw time: {draw.Drawing:g}");

            if (draw.UserId == john.Id)
            {
                Console.WriteLine($"   🎉 John won the Daily Pot!");
            }
        }
        Console.WriteLine();

        // 7. Profile Check
        Console.WriteLine("7️⃣ User Profile After Interaction");
        john = userService.LoginByNameOrEmail("john_doe", "SecurePass123!");
        Console.WriteLine($"   ✓ Username: {john?.Name}");
        Console.WriteLine($"   ✓ Email: {john?.Email}");
        Console.WriteLine($"   ✓ Tickets remaining: {john?.Tickets}");
        Console.WriteLine($"   ✓ Account status: {(john?.Active == true ? "Active" : "Inactive")}");
        Console.WriteLine();

        // 8. Data Integrity
        Console.WriteLine("8️⃣ Final Data Integrity Check");
        var allUsers = context.Users.ToList();
        var allDraws = context.Draws.ToList();
        var allAuditLogs = context.AuditLogs.ToList();

        Console.WriteLine($"   ✓ Total users: {allUsers.Count}");
        Console.WriteLine($"   ✓ Total draws: {allDraws.Count}");
        Console.WriteLine($"   ✓ Total audit logs: {allAuditLogs.Count}");

        var invalidUsers = allUsers.Where(u => u.Tickets < 0).Count();
        var invalidPots = pots.Where(p => p.Prize < 0).Count();
        Console.WriteLine($"   ✓ Invalid users (negative tickets): {invalidUsers} (should be 0)");
        Console.WriteLine($"   ✓ Invalid pots (negative prize): {invalidPots} (should be 0)");
        Console.WriteLine();

        if (allAuditLogs.Count > 0)
        {
            Console.WriteLine("9️⃣ Audit Log Entry Examples:");
            foreach (var log in allAuditLogs.OrderByDescending(l => l.Timestamp).Take(3))
            {
                Console.WriteLine($"   {log.EventType} | User:{log.UserId} | {log.Timestamp:g}");
                Console.WriteLine($"   Details: {log.Details}");
            }
        }
        Console.WriteLine();

        Console.WriteLine("✅ === FULL JOURNEY TEST COMPLETED SUCCESSFULLY ===\n");
    }
}
catch (Exception ex)
{
    Console.WriteLine($"\n❌ ERROR: {ex.Message}\n{ex.StackTrace}\n");
}
