// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ce49f81cc538.js');self.addEventListener('install',()=>self.skipWaiting());