using System;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;

namespace SmartPark;

public static class ExitEndpoints
{
    public static void MapExitEndpoints(
        WebApplication app)
    {
        Checkout checkout = new();

        // حساب المدة والرسوم
        app.MapPost("/api/exit/calculate",
            (ExitRequest request) =>
        {
            int duration = Payment.CalculateDuration(
                request.EntryTime, DateTime.Now);

            return Results.Ok(new
            {
                duration,
                fee = Payment.CalculateFee(duration)
            });
        });

        // تسجيل عملية الخروج
        app.MapPost("/api/exit/confirm",
            (ExitRequest request) =>
        {
            var record = checkout.CheckOut(
                request.PlateNumber,
                request.SlotId,
                request.EntryTime);

            return Results.Ok(record);
        });

        // عرض سجل الخروج
        app.MapGet("/api/exit/history", () =>
            Results.Ok(checkout.GetHistory()));

        // استرجاع آخر عملية خروج
        app.MapPost("/api/exit/undo", () =>
        {
            var record = checkout.UndoExit();

            if (record == null)
                return Results.NotFound();

            return Results.Ok(record);
        });
    }
}