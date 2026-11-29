// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-171df4fd7497.js');self.addEventListener('install',()=>self.skipWaiting());