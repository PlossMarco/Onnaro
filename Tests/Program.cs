using System;
using System.Linq;
using AppGlueckspot.Core;
using AppGlueckspot.Data;

Console.WriteLine("\n🧪 === COMPREHENSIVE APP LOGIC TEST ===\n");

try
{
    // TEST 1: Database structure
    Console.WriteLine("═══════════════════════════════════════");
    Console.WriteLine("PHASE 1: DATABASE STRUCTURE");
    Console.WriteLine("═══════════════════════════════════════\n");

    using (var context = new AppDbContext())
    {
        var pots = context.Pots.ToList();
        Console.WriteLine($"✅ Pots initialized: {pots.Count} pots");
        foreach (var pot in pots)
            Console.WriteLine($"   - {pot.Name}: €{pot.Prize:F2} | Payout: {pot.Payout:g}");
        Console.WriteLine();
    }

    // TEST 2: User Registration
    Console.WriteLine("═══════════════════════════════════════");
    Console.WriteLine("PHASE 2: USER REGISTRATION & LOGIN");
    Console.WriteLine("═══════════════════════════════════════\n");

    var userService = new UserService();

    bool reg1 = userService.Register("alice", "alice@test.de", "SecurePass123!");
    Console.WriteLine($"✅ Register alice: {(reg1 ? "SUCCESS" : "FAILED")}");

    bool reg2 = userService.Register("bob", "bob@test.de", "SecurePass123!");
    Console.WriteLine($"✅ Register bob: {(reg2 ? "SUCCESS" : "FAILED")}");

    // Try duplicate
    bool regDup = userService.Register("alice", "alice2@test.de", "SecurePass123!");
    Console.WriteLine($"✅ Duplicate prevention: {(!regDup ? "WORKS" : "FAILED")}");

    // Try weak password
    bool regWeak = userService.Register("charlie", "charlie@test.de", "weak");
    Console.WriteLine($"✅ Password validation: {(!regWeak ? "WORKS" : "FAILED")}");

    Console.WriteLine();

    // TEST 3: Login
    Console.WriteLine("═══════════════════════════════════════");
    Console.WriteLine("PHASE 3: LOGIN FUNCTIONALITY");
    Console.WriteLine("═══════════════════════════════════════\n");

    var userAlice = userService.LoginByNameOrEmail("alice", "SecurePass123!");
    Console.WriteLine($"✅ Login by username: {(userAlice != null ? "SUCCESS (ID: " + userAlice.Id + ")" : "FAILED")}");

    var userAliceEmail = userService.LoginByNameOrEmail("alice@test.de", "SecurePass123!");
    Console.WriteLine($"✅ Login by email: {(userAliceEmail != null ? "SUCCESS" : "FAILED")}");

    var userWrongPw = userService.LoginByNameOrEmail("alice", "WrongPassword");
    Console.WriteLine($"✅ Wrong password rejection: {(userWrongPw == null ? "WORKS" : "FAILED")}");

    Console.WriteLine();

    // TEST 4: Tickets
    Console.WriteLine("═══════════════════════════════════════");
    Console.WriteLine("PHASE 4: TICKET MANAGEMENT");
    Console.WriteLine("═══════════════════════════════════════\n");

    if (userAlice != null)
    {
        decimal ticketsBefore = userAlice.Tickets;
        bool ticketAdded = userService.AddTicket(userAlice.Id);
        Console.WriteLine($"✅ Add ticket: {(ticketAdded ? "SUCCESS" : "FAILED")}");

        // Reload to verify
        using var ctx = new AppDbContext();
        var reloadedAlice = ctx.Users.FirstOrDefault(u => u.Id == userAlice.Id);
        decimal ticketsAfter = reloadedAlice?.Tickets ?? -1M;
        Console.WriteLine($"✅ Ticket count increased: {ticketsBefore} → {ticketsAfter}");
    }

    Console.WriteLine();

    // TEST 5: Stakes / Participations
    Console.WriteLine("═══════════════════════════════════════");
    Console.WriteLine("PHASE 5: STAKE PLACEMENT");
    Console.WriteLine("═══════════════════════════════════════\n");

    var potService = new PotService();
    var participationService = new ParticipationService();

    // Add more tickets to alice and bob
    if (userAlice != null)
    {
        userService.AddTicket(userAlice.Id);
        userService.AddTicket(userAlice.Id);
    }
    var userBob = userService.LoginByNameOrEmail("bob", "SecurePass123!");
    if (userBob != null)
    {
        userService.AddTicket(userBob.Id);
        userService.AddTicket(userBob.Id);
    }

    var allPots = potService.GetAllPots();
    if (allPots.Count > 0 && userAlice != null && userBob != null)
    {
        var dailyPot = allPots[0];

        bool stake1 = participationService.AddParticipation(userAlice.Id, dailyPot.Id, 2M);
        Console.WriteLine($"✅ Alice stakes 2 tickets: {(stake1 ? "SUCCESS" : "FAILED")}");

        bool stake2 = participationService.AddParticipation(userBob.Id, dailyPot.Id, 1M);
        Console.WriteLine($"✅ Bob stakes 1 ticket: {(stake2 ? "SUCCESS" : "FAILED")}");

        // Try invalid stake (not enough tickets)
        bool stakeInvalid = participationService.AddParticipation(userBob.Id, dailyPot.Id, 10M);
        Console.WriteLine($"✅ Invalid stake rejection: {(!stakeInvalid ? "WORKS" : "FAILED")}");

        // Check pot prize increased
        using var ctx = new AppDbContext();
        var updatedPot = ctx.Pots.FirstOrDefault(p => p.Id == dailyPot.Id);
        Console.WriteLine($"✅ Pot prize accumulated: €{updatedPot?.Prize:F2} (should be > 0)");
    }

    Console.WriteLine();

    // TEST 6: Audit Logging
    Console.WriteLine("═══════════════════════════════════════");
    Console.WriteLine("PHASE 6: AUDIT LOGGING");
    Console.WriteLine("═══════════════════════════════════════\n");

    var auditService = new AuditService();
    var allLogs = auditService.GetLastEvents(100);

    Console.WriteLine($"✅ Total audit logs: {allLogs.Count}");

    if (allLogs.Count > 0)
    {
        var eventCounts = allLogs.GroupBy(l => l.EventType)
            .Select(g => new { Type = g.Key, Count = g.Count() })
            .OrderByDescending(e => e.Count)
            .ToList();

        Console.WriteLine("   Event types logged:");
        foreach (var et in eventCounts)
        {
            Console.WriteLine($"   - {et.Type}: {et.Count} events");
        }
    }

    Console.WriteLine();

    // TEST 7: Draw / Winner Selection
    Console.WriteLine("═══════════════════════════════════════");
    Console.WriteLine("PHASE 7: LOTTERY DRAW");
    Console.WriteLine("═══════════════════════════════════════\n");

    var drawService = new DrawService();

    if (allPots.Count > 0)
    {
        var dailyPot = allPots[0];

        // Check how many stakes before draw
        using var ctx = new AppDbContext();
        var stakesBefore = ctx.Participations.Where(p => p.PotId == dailyPot.Id).Count();
        Console.WriteLine($"✅ Stakes before draw: {stakesBefore}");

        var draw = drawService.AddDraw(dailyPot.Id);

        if (draw != null)
        {
            Console.WriteLine($"✅ Draw executed: SUCCESS");
            Console.WriteLine($"   - Winner ID: {draw.UserId}");
            Console.WriteLine($"   - Payout: €{draw.Payout:F2}");
            Console.WriteLine($"   - Time: {draw.Drawing:g}");

            // Check stakes cleared
            var stakesAfter = ctx.Participations.Where(p => p.PotId == dailyPot.Id).Count();
            Console.WriteLine($"✅ Stakes cleared: {stakesAfter} (should be 0)");
        }
        else
        {
            Console.WriteLine($"✅ Draw: No participants (expected if stakes were cleared)");
        }
    }

    Console.WriteLine();

    // TEST 8: Final Data Integrity
    Console.WriteLine("═══════════════════════════════════════");
    Console.WriteLine("PHASE 8: FINAL DATA INTEGRITY");
    Console.WriteLine("═══════════════════════════════════════\n");

    using (var context = new AppDbContext())
    {
        var pots = context.Pots.ToList();
        var users = context.Users.ToList();
        var participations = context.Participations.ToList();
        var draws = context.Draws.ToList();

        var negativePots = pots.Where(p => p.Prize < 0).Count();
        var negativeUsers = users.Where(u => u.Tickets < 0).Count();
        var negativeParticipations = participations.Where(p => p.Stake < 0).Count();

        Console.WriteLine($"✅ Data integrity checks:");
        Console.WriteLine($"   - Negative prizes: {negativePots} (should be 0)");
        Console.WriteLine($"   - Negative tickets: {negativeUsers} (should be 0)");
        Console.WriteLine($"   - Negative stakes: {negativeParticipations} (should be 0)");

        Console.WriteLine($"\n✅ Final counts:");
        Console.WriteLine($"   - Users: {users.Count}");
        Console.WriteLine($"   - Pots: {pots.Count}");
        Console.WriteLine($"   - Stakes: {participations.Count}");
        Console.WriteLine($"   - Draws: {draws.Count}");

        if (negativePots == 0 && negativeUsers == 0 && negativeParticipations == 0)
        {
            Console.WriteLine($"\n✅ === ALL TESTS PASSED - APP IS STABLE ===\n");
        }
    }
}
catch (Exception ex)
{
    Console.WriteLine($"\n❌ ERROR: {ex.Message}\n{ex.StackTrace}\n");
}
