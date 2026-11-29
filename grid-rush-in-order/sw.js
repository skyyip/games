// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-59f486ab6403.js');self.addEventListener('install',()=>self.skipWaiting());