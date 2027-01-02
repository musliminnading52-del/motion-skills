# Skrip slide -> teks sebutan: nombor jadi perkataan Melayu supaya TTS tak salah baca
import re,html
D='kosong satu dua tiga empat lima enam tujuh lapan sembilan'.split()
def w(n):
    if n<10: return D[n]
    if n<20: return {10:'sepuluh',11:'sebelas'}.get(n) or D[n-10]+' belas'
    for v,u in ((10**6,'juta'),(1000,'ribu'),(100,'ratus'),(10,'puluh')):
        if n>=v:
            q,r=divmod(n,v); return ('se'+u if q==1 and v<10**6 else w(q)+' '+u)+(' '+w(r) if r else '')
def say(t):
    t=html.unescape(t)
    t=re.sub(r'\bRM(\d+(?:,\d{3})*)',lambda m:w(int(m[1].replace(',','')))+' ringgit',t)
    t=re.sub(r'\bQ(\d)',lambda m:'Q '+w(int(m[1])),t)
    t=re.sub(r'\d+(?:,\d{3})*',lambda m:w(int(m[0].replace(',',''))),t)
    return re.sub(r'(^|[.?!:] )([a-z])',lambda m:m[1]+m[2].upper(),t)
assert [w(x) for x in (0,11,15,21,100,1000,2345,165000)]==['kosong','sebelas','lima belas','dua puluh satu','seratus','seribu','dua ribu tiga ratus empat puluh lima','seratus enam puluh lima ribu']
assert say('RM1,000, RM700, 2,345, Q4.')=='Seribu ringgit, tujuh ratus ringgit, dua ribu tiga ratus empat puluh lima, Q empat.'
