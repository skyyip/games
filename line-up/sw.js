// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-25ab7eda0714.js');self.addEventListener('install',()=>self.skipWaiting());