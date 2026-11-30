// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-983d59ec6e71.js');self.addEventListener('install',()=>self.skipWaiting());