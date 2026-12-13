using System;

namespace SmartPark;

public class Payment
{
    public const decimal HourlyRate = 50;

    // حساب مدة الركن بالدقائق
    public static int CalculateDuration(
        DateTime entryTime, DateTime exitTime)
    {
        return (int)Math.Max(0,
            Math.Ceiling(
                (exitTime - entryTime).TotalMinutes));
    }

    // حساب رسوم الركن
    public static decimal CalculateFee(int minutes)
    {
        decimal hours = Math.Max(1,
            Math.Ceiling(minutes / 60m));

        return hours * HourlyRate;
    }
}