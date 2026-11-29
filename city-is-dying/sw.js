// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-34418f11125f.js');self.addEventListener('install',()=>self.skipWaiting());