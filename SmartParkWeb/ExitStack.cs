using System.Collections.Generic;

namespace SmartPark;

public class ExitStack
{
    private Stack<ExitRecord> records = new();

    // إضافة عملية خروج
    public void Push(ExitRecord record)
    {
        records.Push(record);
    }

    // استرجاع آخر عملية خروج
    public ExitRecord? Pop()
    {
        if (records.Count == 0)
            return null;

        return records.Pop();
    }

    // عرض جميع عمليات الخروج
    public ExitRecord[] GetHistory()
    {
        return records.ToArray();
    }
}