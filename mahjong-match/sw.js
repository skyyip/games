// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e066021c1219.js');self.addEventListener('install',()=>self.skipWaiting());