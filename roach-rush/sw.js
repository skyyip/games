// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-fb1cfe75ac4b.js');self.addEventListener('install',()=>self.skipWaiting());