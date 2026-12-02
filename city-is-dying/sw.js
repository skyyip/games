// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4e00929768f1.js');self.addEventListener('install',()=>self.skipWaiting());