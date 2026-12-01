// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f12751f0fbc8.js');self.addEventListener('install',()=>self.skipWaiting());