// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-71fbb4e39497.js');self.addEventListener('install',()=>self.skipWaiting());