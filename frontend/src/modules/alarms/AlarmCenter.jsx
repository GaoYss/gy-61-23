import { useState } from "react";
import { CheckCircle2, History, Siren } from "lucide-react";

import { EmptyState } from "../../components/EmptyState";
import { StatusBadge } from "../../components/StatusBadge";
import { formatDateTime } from "../../utils/format";
import { accessApi } from "../../api/client";

export function AlarmCenter({ data, onAlarmUpdated }) {
  const [activeTab, setActiveTab] = useState("pending");
  const [processingId, setProcessingId] = useState(null);

  const pendingAlarms = data.alarms.filter((alarm) => alarm.status !== "resolved");
  const resolvedAlarms = data.alarms.filter((alarm) => alarm.status === "resolved");

  const displayAlarms = activeTab === "pending" ? pendingAlarms : resolvedAlarms;

  async function handleResolve(alarmId) {
    setProcessingId(alarmId);
    try {
      await accessApi.updateAlarmStatus(alarmId, "resolved", "管理员");
      if (onAlarmUpdated) {
        onAlarmUpdated(alarmId, "resolved");
      }
    } catch (error) {
      console.error("处理报警失败:", error);
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <section className="view-stack">
      <header className="page-header">
        <div>
          <h1>异常报警中心</h1>
          <p>集中处理尾随、暴力开门、设备离线和黑名单相关报警。</p>
        </div>
      </header>

      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === "pending" ? "active" : ""}`}
          onClick={() => setActiveTab("pending")}
        >
          <Siren size={16} />
          未处理报警
          <span className="tab-count">{pendingAlarms.length}</span>
        </button>
        <button
          className={`tab-btn ${activeTab === "resolved" ? "active" : ""}`}
          onClick={() => setActiveTab("resolved")}
        >
          <History size={16} />
          历史记录
          <span className="tab-count">{resolvedAlarms.length}</span>
        </button>
      </div>

      <div className="alarm-list">
        {displayAlarms.map((alarm) => (
          <article className="alarm-item" key={alarm.id}>
            <div className="alarm-icon"><Siren size={20} /></div>
            <div className="alarm-body">
              <div className="alarm-title">
                <strong>{alarm.title}</strong>
                <div>
                  <StatusBadge value={alarm.level} label={alarm.level_display} />
                  <StatusBadge value={alarm.status} label={alarm.status_display} />
                </div>
              </div>
              <p>{alarm.description}</p>
              <span>
                {alarm.device_name} · {alarm.alarm_type_display} · {formatDateTime(alarm.occurred_at)}
                {alarm.handled_at && (
                  <> · 处理时间：{formatDateTime(alarm.handled_at)}</>
                )}
                {alarm.handled_by && (
                  <> · 处理人：{alarm.handled_by}</>
                )}
              </span>
            </div>
            {activeTab === "pending" && (
              <div className="alarm-actions">
                <button
                  className="btn-primary btn-sm"
                  onClick={() => handleResolve(alarm.id)}
                  disabled={processingId === alarm.id}
                >
                  <CheckCircle2 size={16} />
                  {processingId === alarm.id ? "处理中..." : "标记已处理"}
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
      {!displayAlarms.length && <EmptyState />}
    </section>
  );
}
