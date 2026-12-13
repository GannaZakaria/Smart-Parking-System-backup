using System;

namespace SmartPark;

public class Checkout
{
    private readonly ExitStack exitStack = new();

    // تسجيل خروج السيارة
    public ExitRecord CheckOut(
        string plate, string slot, DateTime entryTime)
    {
        DateTime exitTime = DateTime.Now;

        int duration = Payment.CalculateDuration(
            entryTime, exitTime);

        ExitRecord record = new()
        {
            PlateNumber = plate,
            SlotId = slot,
            EntryTime = entryTime,
            ExitTime = exitTime,
            Duration = duration,
            Fee = Payment.CalculateFee(duration)
        };

        exitStack.Push(record);
        return record;
    }

    // عرض سجل الخروج
    public ExitRecord[] GetHistory()
    {
        return exitStack.GetHistory();
    }

    // استرجاع آخر عملية خروج
    public ExitRecord? UndoExit()
    {
        return exitStack.Pop();
    }
}