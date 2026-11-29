// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f873fca117f7.js');self.addEventListener('install',()=>self.skipWaiting());