'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  Calendar,
  Filter,
  FileText,
  Download,
} from 'lucide-react';

type DateRange = 'Last 1 Day' | 'Last 2 Days' | 'Last 3 Days' | 'All History';
type DataType = 'Students Only' | 'Employees Only' | 'Both';
type ExportFormat = 'CSV' | 'Excel' | 'PDF';

const dateRangeOptions: DateRange[] = [
  'Last 1 Day',
  'Last 2 Days',
  'Last 3 Days',
  'All History',
];
const dataTypeOptions: DataType[] = ['Students Only', 'Employees Only', 'Both'];
const formatOptions: { name: ExportFormat; description: string }[] = [
  { name: 'CSV', description: 'Comma-separated values' },
  { name: 'Excel', description: 'Microsoft Excel file' },
  { name: 'PDF', description: 'Portable document' },
];

const recentExports: {
    filename: string;
    date: string;
    records: number;
    size: string;
}[] = [];

export default function ExportData() {
  const [dateRange, setDateRange] = useState<DateRange>('Last 1 Day');
  const [dataType, setDataType] = useState<DataType>('Students Only');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('CSV');

  const estimatedRecords = {
    'Last 1 Day': {
      'Students Only': 0,
      'Employees Only': 0,
      Both: 0,
    },
    'Last 2 Days': {
      'Students Only': 0,
      'Employees Only': 0,
      Both: 0,
    },
    'Last 3 Days': {
      'Students Only': 0,
      'Employees Only': 0,
      Both: 0,
    },
    'All History': {
      'Students Only': 0,
      'Employees Only': 0,
      Both: 0,
    },
  };
  
  const getEstimatedRecords = () => {
    if(dateRange in estimatedRecords && dataType in estimatedRecords[dateRange]) {
        return estimatedRecords[dateRange][dataType];
    }
    return 0;
  }

  const getDays = () => {
      switch(dateRange) {
          case 'Last 1 Day': return '1 day(s)';
          case 'Last 2 Days': return '2 day(s)';
          case 'Last 3 Days': return '3 day(s)';
          case 'All History': return 'All History';
      }
  }
   const getDataType = () => {
      switch(dataType) {
          case 'Students Only': return 'Students';
          case 'Employees Only': return 'Employees';
          case 'Both': return 'Students & Employees';
      }
  }


  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Export Data</h1>
          <p className="text-muted-foreground">
            Download attendance records for analysis
          </p>
        </div>
      </div>
      
      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold mb-6">Export Settings</h2>
          <div className="space-y-8">
            {/* Date Range Selection */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                Select Date Range
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {dateRangeOptions.map((option) => (
                  <Button
                    key={option}
                    variant={dateRange === option ? 'default' : 'outline'}
                    onClick={() => setDateRange(option)}
                    className="w-full"
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </div>

            {/* Data Type Selection */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Filter className="h-4 w-4 text-muted-foreground" />
                Data Type
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {dataTypeOptions.map((option) => (
                  <Button
                    key={option}
                    variant={dataType === option ? 'default' : 'outline'}
                    onClick={() => setDataType(option)}
                    className="w-full"
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </div>

            {/* Export Format Selection */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <FileText className="h-4 w-4 text-muted-foreground" />
                Export Format
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {formatOptions.map((option) => (
                  <Card
                    key={option.name}
                    className={cn(
                      'p-4 cursor-pointer hover:border-primary',
                      exportFormat === option.name && 'border-primary bg-primary/5'
                    )}
                    onClick={() => setExportFormat(option.name)}
                  >
                    <h3 className="font-semibold">{option.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {option.description}
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          </div>
          
          {/* Export Summary */}
          <div className="mt-8 p-4 bg-primary/5 rounded-lg border border-primary/20">
              <h3 className="font-semibold text-lg mb-2">Export Summary</h3>
              <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                  <li>Date Range: {getDays()}</li>
                  <li>Data Type: {getDataType()}</li>
                  <li>Format: {exportFormat}</li>
                  <li>Estimated Records: {getEstimatedRecords()}</li>
              </ul>
          </div>

          {/* Export Button */}
          <Button size="lg" className="w-full mt-6">
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Recent Exports</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {recentExports.length > 0 ? recentExports.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between rounded-lg border p-4"
            >
              <div className="flex items-center gap-4">
                <FileText className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-semibold">{item.filename}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.date} • {item.records} records • {item.size}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon">
                <Download className="h-5 w-5" />
                <span className="sr-only">Download Export</span>
              </Button>
            </div>
          )) : <p className="text-muted-foreground">No recent exports.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
