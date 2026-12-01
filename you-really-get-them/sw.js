// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-03248651c623.js');self.addEventListener('install',()=>self.skipWaiting());