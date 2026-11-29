// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-70fa1a4dff6d.js');self.addEventListener('install',()=>self.skipWaiting());