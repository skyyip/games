// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-eb55687eea58.js');self.addEventListener('install',()=>self.skipWaiting());