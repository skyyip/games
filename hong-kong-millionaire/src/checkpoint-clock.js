// Calibrate from a server timestamp, then ignore wall-clock adjustments.
export function createCheckpointClock(serverAt, monotonic = () => performance.now()) {
 const origin = monotonic();let latest=serverAt;
 return () => (latest=Math.max(latest,serverAt+Math.max(0,monotonic()-origin)));
}
