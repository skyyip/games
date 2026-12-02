// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ee8518db545a.js');self.addEventListener('install',()=>self.skipWaiting());