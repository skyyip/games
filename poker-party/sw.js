// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9aa4d696ab4a.js');self.addEventListener('install',()=>self.skipWaiting());