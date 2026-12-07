"use client";
import { useState } from "react";
import { Check, Download, FileText, LayoutTemplate, MessageSquareText, Pencil } from "lucide-react";
import { EXAMPLE } from "@/lib/product";
import { renderWebsite, WebsitePresentation } from "@/lib/offer-strategies";
import { DemoPreview } from "./demo-preview";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { NativeSelect } from "./ui/native-select";
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

enum OfferPart { Website = "website", Message = "message", Scope = "scope" }

export function ExampleEditor({startHref, exampleHref = "/przyklad", compact = false}:{startHref:string; exampleHref?:string; compact?:boolean}) {
  const [data,setData] = useState(EXAMPLE);
  function download() {
    const url=URL.createObjectURL(new Blob([renderWebsite(data,true,WebsitePresentation.Standalone,window.location.origin)],{type:"text/html;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download="nocne-akta-koncepcja.html";link.click();URL.revokeObjectURL(url);
  }
  if(compact)return <div className="proposal-preview proposal-preview--compact">
    <div className="preview-window-bar"><span>Twoja propozycja</span><span className="preview-example-label">Przykład</span></div>
    <div className="proposal-heading"><div><span className="small-label">NOCNE AKTA · GRY PDF</span><strong>Pomysł na wspólny wieczór</strong></div><span className="sample-tag"><Check size={13} aria-hidden="true"/>Do omówienia</span></div>
    <Tabs defaultValue={OfferPart.Website} className="proposal-tabs">
      <TabsList aria-label="Zobacz materiały przykładowej propozycji" className="proposal-tab-list">
        <TabsTrigger value={OfferPart.Website}><LayoutTemplate size={15} aria-hidden="true"/>Strona</TabsTrigger>
        <TabsTrigger value={OfferPart.Message}><MessageSquareText size={15} aria-hidden="true"/>Wiadomość</TabsTrigger>
        <TabsTrigger value={OfferPart.Scope}><FileText size={15} aria-hidden="true"/>Zakres</TabsTrigger>
      </TabsList>
      <TabsContent value={OfferPart.Website} className="compact-proposal-content"><DemoPreview data={data} example cover/></TabsContent>
      <TabsContent value={OfferPart.Message} className="compact-proposal-content compact-writing"><span className="small-label">TEMAT WIADOMOŚCI</span><h3>{data.offer.subject}</h3><p>{data.offer.message}</p></TabsContent>
      <TabsContent value={OfferPart.Scope} className="compact-proposal-content compact-writing"><span className="small-label">PROPONOWANY ZAKRES</span><h3>Strona, którą klient może ocenić.</h3><p>{data.offer.scope}</p><div className="compact-next"><strong>Następny krok</strong><p>{data.nextAction}</p></div></TabsContent>
    </Tabs>
    <div className="proposal-caption"><span>Sprawdź pomysł. Dodaj swój.</span><a href={exampleHref}><Pencil size={14} aria-hidden="true"/>Otwórz edytor</a></div>
  </div>;
  return <div className="proposal-preview example-workbench">
    <div className="proposal-heading"><div><span className="small-label">PRZYKŁAD DO EDYCJI</span><strong>{data.business}</strong></div><span className="sample-tag">Przykład</span></div>
    <div className="proposal-reason"><span className="small-label">POMYSŁ NA PROPOZYCJĘ</span><p>{data.evidence[0].statement}</p></div>
    <Tabs defaultValue={OfferPart.Website} className="proposal-tabs">
      <TabsList aria-label="Materiały propozycji" className="proposal-tab-list">
        <TabsTrigger value={OfferPart.Website}>Koncepcja strony</TabsTrigger>
        <TabsTrigger value={OfferPart.Message}>Wiadomość</TabsTrigger>
        <TabsTrigger value={OfferPart.Scope}>Zakres</TabsTrigger>
      </TabsList>
      <TabsContent value={OfferPart.Website} className="proposal-content proposal-layout">
        <div className="proposal-controls"><h2>Dodaj swój pomysł.</h2><p>Zmień nagłówek. Podgląd obok pokaże efekt od razu.</p>
          <label>Nagłówek<Input value={data.demo.headline} onChange={e=>setData({...data,demo:{...data.demo,headline:e.target.value}})} maxLength={180}/></label>
          <label>Opis<Textarea rows={5} value={data.demo.description} onChange={e=>setData({...data,demo:{...data.demo,description:e.target.value}})} maxLength={900}/></label>
          <label>Kolorystyka<NativeSelect value={data.demo.theme} onChange={e=>setData({...data,demo:{...data.demo,theme:e.target.value as typeof data.demo.theme}})}><option value="ink">Atrament</option><option value="sage">Szałwia</option><option value="clay">Glina</option></NativeSelect></label>
          <Button variant="ghost" className="example-download" onClick={download}><Download size={16}/> Pobierz koncepcję HTML</Button>
        </div><DemoPreview data={data} example/>
      </TabsContent>
      <TabsContent value={OfferPart.Message} className="proposal-content proposal-writing">
        <div className="example-writing-intro"><h2>Wiadomość, która pokazuje konkret.</h2><p>Punkt wyjścia, pomysł i zaproszenie do rozmowy. Dopracuj treść przed wysłaniem.</p></div>
        <label>Wiadomość do klienta<Textarea rows={12} value={data.offer.message} onChange={e=>setData({...data,offer:{...data.offer,message:e.target.value}})} maxLength={6000}/></label>
      </TabsContent>
      <TabsContent value={OfferPart.Scope} className="proposal-content proposal-writing">
        <div className="example-writing-intro"><h2>Jasno określ, co dostarczysz.</h2><p>Zakres daje rozmowie punkt odniesienia. Cenę i termin ustal na podstawie swojej usługi.</p></div>
        <label>Zakres propozycji<Textarea rows={6} value={data.offer.scope} onChange={e=>setData({...data,offer:{...data.offer,scope:e.target.value}})} maxLength={2500}/></label>
        <div className="proposal-next"><span className="small-label">NASTĘPNY KROK</span><p>{data.nextAction}</p></div>
      </TabsContent>
    </Tabs>
    <div className="proposal-footer"><div><strong>Gotowe na własną firmę?</strong><span>Pierwszą własną propozycję zapiszesz bez opłaty. Zmiany w tym przykładzie pozostają w bieżącej karcie.</span></div><a href={startHref} className="primary-link">Przygotuj własną ofertę</a></div>
  </div>;
}
