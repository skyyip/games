// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-08bbde61514e.js');self.addEventListener('install',()=>self.skipWaiting());