import { useMemo, useState } from "react";

import { AppShell } from "./components/AppShell";
import { AlarmCenter } from "./modules/alarms/AlarmCenter";
import { Dashboard } from "./modules/dashboard/Dashboard";
import { DeviceManagement } from "./modules/devices/DeviceManagement";
import { DoorLogSearch } from "./modules/logs/DoorLogSearch";
import { VisitorRecords } from "./modules/visitors/VisitorRecords";
import { useAccessData } from "./hooks/useAccessData";

export default function App() {
  const [activeView, setActiveView] = useState("dashboard");
  const accessData = useAccessData();
  const [localAlarms, setLocalAlarms] = useState(null);

  function handleAlarmUpdated(alarmId, newStatus) {
    setLocalAlarms((prev) => {
      const source = prev || accessData.alarms;
      return source.map((alarm) =>
        alarm.id === alarmId
          ? {
              ...alarm,
              status: newStatus,
              status_display: newStatus === "resolved" ? "已处理" : alarm.status_display,
              handled_by: alarm.handled_by || "管理员",
              handled_at: alarm.handled_at || new Date().toISOString(),
            }
          : alarm
      );
    });
  }

  const mergedData = useMemo(() => {
    if (localAlarms) {
      return { ...accessData, alarms: localAlarms };
    }
    return accessData;
  }, [accessData, localAlarms]);

  const content = useMemo(() => {
    const props = { data: mergedData };
    const views = {
      dashboard: <Dashboard {...props} />,
      devices: <DeviceManagement {...props} />,
      visitors: <VisitorRecords {...props} />,
      alarms: <AlarmCenter {...props} onAlarmUpdated={handleAlarmUpdated} />,
      logs: <DoorLogSearch {...props} />,
    };
    return views[activeView] || views.dashboard;
  }, [mergedData, activeView]);

  return (
    <AppShell activeView={activeView} onChangeView={setActiveView}>
      {content}
    </AppShell>
  );
}
