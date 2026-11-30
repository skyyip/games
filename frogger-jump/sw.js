// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-12945566f970.js');self.addEventListener('install',()=>self.skipWaiting());