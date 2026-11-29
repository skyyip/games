// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6184459dbbcd.js');self.addEventListener('install',()=>self.skipWaiting());