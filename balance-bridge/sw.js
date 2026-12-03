// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6713eda2d945.js');self.addEventListener('install',()=>self.skipWaiting());