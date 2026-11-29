// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9a6111eb219b.js');self.addEventListener('install',()=>self.skipWaiting());